import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Server, Wifi } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [health, setHealth] = useState(null);
  const [devices, setDevices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [healthResponse, devicesResponse, alertsResponse] = await Promise.all([
          fetch(`${API_URL}/health`),
          fetch(`${API_URL}/devices`),
          fetch(`${API_URL}/alerts`),
        ]);
        setHealth(await healthResponse.json());
        setDevices((await devicesResponse.json()).devices || []);
        setAlerts((await alertsResponse.json()).alerts || []);
        setError("");
      } catch {
        setError("Cannot reach the NetPulse backend");
      }
    };

    load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const online = devices.filter((device) => device.status === "up").length;

  return (
    <main>
      <header className="topbar">
        <div className="brand"><Activity size={22} /> <span>NETPULSE</span></div>
        <div className={`status ${error ? "status-down" : ""}`}>
          <span className="status-dot" /> {error ? "Backend offline" : "Backend online"}
        </div>
      </header>

      <section className="shell">
        <div className="heading">
          <div>
            <p className="eyebrow">Network operations</p>
            <h1>Infrastructure overview</h1>
          </div>
          <p className="service">{health?.service || "netpulse-backend"}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="metrics">
          <article><Server /><div><span>Devices</span><strong>{devices.length}</strong></div></article>
          <article><Wifi /><div><span>Online</span><strong>{online}</strong></div></article>
          <article><AlertTriangle /><div><span>Alerts</span><strong>{alerts.length}</strong></div></article>
        </div>

        <div className="content-grid">
          <section className="panel">
            <h2>Managed devices</h2>
            <div className="device-list">
              {devices.map((device) => (
                <article className="device" key={device.id}>
                  <div className="device-icon"><Server size={18} /></div>
                  <div className="device-name"><strong>{device.id}</strong><span>{device.role}</span></div>
                  <div className="platform">{device.platform}</div>
                  <div className="device-status"><span />{device.status}</div>
                </article>
              ))}
            </div>
          </section>

          <aside className="panel">
            <h2>Active alerts</h2>
            {alerts.map((alert, index) => (
              <article className="alert" key={`${alert.device}-${index}`}>
                <AlertTriangle size={18} />
                <div><strong>{alert.device}</strong><span>{alert.message}</span></div>
                <b>{alert.severity}</b>
              </article>
            ))}
          </aside>
        </div>
      </section>
    </main>
  );
}
