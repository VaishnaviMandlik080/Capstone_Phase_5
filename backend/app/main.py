from fastapi import FastAPI, HTTPException
from prometheus_fastapi_instrumentator import Instrumentator
import random
import time

app = FastAPI(title="NetPulse API", version="1.1.0")

Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)

DEVICES = [
    {"id": "rtr-core-01", "role": "Core Router", "platform": "Cisco IOS-XE", "status": "up"},
    {"id": "sw-dist-02", "role": "Distribution Switch", "platform": "Cisco Catalyst", "status": "up"},
    {"id": "sw-access-03", "role": "Access Switch", "platform": "Cisco Catalyst", "status": "up"},
]

@app.get("/health")
def health():
    return {"status": "ok", "service": "netpulse-backend"}

@app.get("/devices")
def list_devices():
    time.sleep(random.uniform(0.01, 0.08))
    return {"count": len(DEVICES), "devices": DEVICES}

@app.get("/alerts")
def list_alerts():
    return {
        "alerts": [
            {"device": "sw-dist-02", "severity": "warning", "message": "Gi0/1 errors increasing"}
        ]
    }

@app.get("/simulate-error")
def simulate_error():
    raise HTTPException(status_code=500, detail="Simulated backend fault for observability testing")
