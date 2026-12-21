"""Dedicated private renderer. Run on a trusted machine, never a public Actions runner."""
import json
import os
import pathlib
import subprocess
import tempfile
import time
import urllib.request
import urllib.error
import boto3
from botocore.config import Config

URL=os.environ["STUDIO_URL"].rstrip("/")
TOKEN=os.environ["RENDER_TOKEN"]
ROOT=pathlib.Path(os.environ.get("VIDEO_REPO", pathlib.Path(__file__).resolve().parents[1])).resolve()
PH=pathlib.Path(os.environ["PHIM_HAY_REPO"]).resolve()
BUCKET=os.environ["R2_BUCKET"]
s3=boto3.client("s3",endpoint_url=os.environ["R2_ENDPOINT"],region_name="auto",config=Config(signature_version="s3v4"))
PY_WB=os.environ.get("WB_PYTHON","python3")
PY_KC=os.environ.get("KC_PYTHON","python3")
PY_PH=os.environ.get("PH_PYTHON","python3")
def call(path, data):
    req=urllib.request.Request(URL+"/api/render/"+path,data=json.dumps(data,ensure_ascii=False).encode(),
        headers={"Authorization":"Bearer "+TOKEN,"Content-Type":"application/json"},method="POST")
    with urllib.request.urlopen(req,timeout=40) as res:
        return json.load(res)
def render(job):
    # The renderer is trusted, but the script is not. Use a dedicated non-root isolated machine.
    # Do not print scripts, tokens or child logs (outputs may contain user data).
    with tempfile.TemporaryDirectory(prefix="studio-") as tmp:
        base=pathlib.Path(tmp); output=base/"out"; output.mkdir()
        jobfile=base/"job.json"; jobfile.write_text(json.dumps(job["payload"],ensure_ascii=False),encoding="utf-8")
        env={k:v for k,v in os.environ.items() if k not in {
             "RENDER_TOKEN","AWS_ACCESS_KEY_ID","AWS_SECRET_ACCESS_KEY","AWS_SESSION_TOKEN","BOOTSTRAP_TOKEN","STUDIO_AUTH_SECRET"}}
        if job["kind"]=="job":
            cmd=[PY_WB,str(ROOT/"engine/lam_video.py"),str(jobfile),str(output)]; cwd=ROOT
        elif job["kind"]=="kc":
            cmd=[PY_KC,str(ROOT/"ke_chuyen/dung_phim.py"),str(jobfile),str(output)]; cwd=ROOT
        elif job["kind"]=="ph":
            # Existing built-in assets only. Shared custom character catalog is read-only.
            data=base/"ph_data"; data.mkdir(); nv=data/"nhan_vat"; nv.mkdir()
            env["PHIM3_HOME"]=str(data)
            cmd=[PY_PH,str(PH/"phim3/chay_web.py"),str(jobfile),str(output)];cwd=PH/"phim3"
        else: raise ValueError("unknown renderer")
        log=base/"render.log"
        try:
            with log.open("wb") as stream:
                subprocess.run(cmd,cwd=cwd,env=env,stdout=stream,stderr=subprocess.STDOUT,timeout=9600,check=True)
        except (subprocess.SubprocessError,OSError):
            raise RuntimeError("Máy dựng phim gặp lỗi; kiểm tra máy chủ riêng.") from None
        info=json.loads((output/"info.json").read_text(encoding="utf-8"))
        if not info.get("ok") or not (output/"video.mp4").is_file():
            raise RuntimeError("Máy dựng không tạo được video.")
        for name,ctype in [("video.mp4","video/mp4"),("video_ngang.mp4","video/mp4"),("bia.jpg","image/jpeg")]:
            file=output/name
            if file.is_file():
                s3.upload_file(str(file),BUCKET,job["prefix"]+name,ExtraArgs={"ContentType":ctype})
        call(job["id"]+"/complete",{"lease":job["lease"],"info":info})
def main():
    print("Private Studio renderer ready",flush=True)
    while True:
        try:
            job=call("claim",{}).get("job")
            if not job: time.sleep(5); continue
            try:
                render(job)
            except Exception:
                print("Render failed",job["id"],flush=True)
                try: call(job["id"]+"/fail",{"lease":job["lease"],"error":"Máy dựng không hoàn thành công việc."})
                except Exception: pass
        except Exception:
            print("Queue temporarily unavailable; retrying",flush=True)
            time.sleep(15)
if __name__=="__main__": main()
