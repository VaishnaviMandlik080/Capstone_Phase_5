from prometheus_client import Gauge, start_http_server
import random
import time

DEVICE_REACHABLE = Gauge("netpulse_device_reachable", "Device reachability", ["device"])
DEVICE_LATENCY = Gauge("netpulse_device_latency_seconds", "Device poll latency", ["device"])
DEVICES = ["rtr-core-01", "sw-dist-02", "sw-access-03"]

if __name__ == "__main__":
    start_http_server(9101)
    while True:
        for device in DEVICES:
            latency = random.uniform(0.005, 0.080)
            DEVICE_REACHABLE.labels(device=device).set(random.choice([1, 1, 1, 0]))
            DEVICE_LATENCY.labels(device=device).set(latency)
        time.sleep(15)
