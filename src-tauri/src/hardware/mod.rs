//! Hardware communication module

use tauri::AppHandle;

/// Start hardware monitoring thread
pub fn start_monitoring(_app: AppHandle) {
    tracing::info!("Starting hardware monitoring...");

    // TODO: Implement hardware status monitoring
    // - Check printer connection periodically
    // - Check PIN pad connection
    // - Monitor serial ports for pump communication
}

/// List available serial ports
pub fn list_serial_ports() -> Vec<String> {
    match serialport::available_ports() {
        Ok(ports) => ports
            .into_iter()
            .map(|p| p.port_name)
            .collect(),
        Err(e) => {
            tracing::warn!("Failed to list serial ports: {}", e);
            vec![]
        }
    }
}
