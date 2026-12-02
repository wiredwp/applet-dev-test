//! `@wiredwp/applet-dev-test` methods in Rust (profile `portable-wasm-v1`).
//!
//! Each verb in `methods!` is exported as `rp_method_<verb>` and must match a
//! method declared in `applet.json`. A method body reaches the app only
//! through `ctx` operations.

use rp_applet_guest::{Ctx, MethodError};
use serde_json::{json, Value};

rp_applet_guest::methods! {
    hello => hello,
    countItems => count_items,
}

const APPLET_ID: &str = "@wiredwp/applet-dev-test";

fn hello(ctx: &Ctx, _: Value) -> Result<Value, MethodError> {
    let applet = if ctx.applet_id.is_empty() { APPLET_ID.to_owned() } else { ctx.applet_id.clone() };
    Ok(json!({ "message": "Hello from Applet Dev Test", "appletId": applet }))
}

/// Counts this Applet's items. Reading resources needs the `resources:read`
/// permission the Applet declares in `applet.json`.
fn count_items(ctx: &Ctx, _: Value) -> Result<Value, MethodError> {
    let rows = ctx
        .op("resources.listByType", json!({ "resourceType": "wiredwp.applet-dev-test.item" }))
        .map_err(|error| MethodError::coded(error.code, error.message))?;
    let count = rows.as_array().map(|items| items.len()).unwrap_or(0);
    Ok(json!({ "count": count }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hello_answers() {
        let out = hello(&Ctx::default(), json!({})).unwrap();
        assert_eq!(out["appletId"], APPLET_ID);
        assert!(out["message"].is_string());
    }

    #[test]
    fn every_declared_method_is_exported() {
        let manifest: Value = serde_json::from_str(include_str!("../../applet.json")).unwrap();
        let prefix = format!("{APPLET_ID}.");
        let mut declared: Vec<String> = manifest["methods"]
            .as_array()
            .unwrap()
            .iter()
            .map(|m| m["name"].as_str().unwrap().trim_start_matches(prefix.as_str()).to_owned())
            .collect();
        let mut exported: Vec<String> = RP_METHOD_VERBS.iter().map(|v| (*v).to_owned()).collect();
        declared.sort();
        exported.sort();
        assert_eq!(declared, exported);
    }
}
