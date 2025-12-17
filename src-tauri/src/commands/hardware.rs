//! Hardware commands (printer, PIN pad, cash drawer)

use crate::models::ApiResponse;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct HardwareStatus {
    pub impressora: DeviceStatus,
    pub pinpad: DeviceStatus,
    pub sat: Option<DeviceStatus>,
    pub gaveta: Option<DeviceStatus>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct DeviceStatus {
    pub connected: bool,
    pub name: Option<String>,
    pub port: Option<String>,
    pub error: Option<String>,
}

#[tauri::command]
pub async fn get_hardware_status() -> Result<ApiResponse<HardwareStatus>, String> {
    // TODO: Implement actual hardware detection
    Ok(ApiResponse::success(HardwareStatus {
        impressora: DeviceStatus {
            connected: true,
            name: Some("Epson TM-T20X".to_string()),
            port: Some("USB001".to_string()),
            error: None,
        },
        pinpad: DeviceStatus {
            connected: true,
            name: Some("Gertec PPC930".to_string()),
            port: Some("COM3".to_string()),
            error: None,
        },
        sat: Some(DeviceStatus {
            connected: false,
            name: None,
            port: None,
            error: Some("SAT não configurado".to_string()),
        }),
        gaveta: Some(DeviceStatus {
            connected: true,
            name: Some("Gaveta Bematech".to_string()),
            port: Some("USB001".to_string()),
            error: None,
        }),
    }))
}

#[tauri::command]
pub async fn testar_impressora() -> Result<ApiResponse<bool>, String> {
    // TODO: Implement printer test
    // Send test print via serial port
    Ok(ApiResponse::success(true))
}

#[tauri::command]
pub async fn abrir_gaveta() -> Result<ApiResponse<bool>, String> {
    // TODO: Implement cash drawer opening
    // Send command via serial port
    Ok(ApiResponse::success(true))
}
