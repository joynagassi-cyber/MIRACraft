//! Le sous-ensemble embarqué doit suffire à mesurer du texte : en natif comme en
//! wasm, aucun scan système n'est disponible dans ce test.

use mira_engine_figcraft::Gateway;
use mira_engine_figcraft_wasm::fonts;
use serde_json::{Value, json};

fn call(gateway: &mut Gateway, operation: &str, document: Option<&str>, payload: Value) -> Value {
    let mut body = json!({
        "contractVersion": "1.0.0",
        "requestId": "font_test",
        "engine": "figcraft",
        "operation": operation,
        "payload": payload,
    });
    if let Some(id) = document {
        body["documentId"] = json!(id);
    }
    gateway.handle(&body)
}

#[test]
fn embedded_subset_loads_as_dejavu_sans() {
    assert_eq!(fonts::install(), vec!["DejaVu Sans".to_string()]);
}

#[test]
fn embedded_subset_measures_text() {
    let mut gateway = Gateway::new();
    let created = call(
        &mut gateway,
        "create_document",
        Some("doc_font"),
        json!({ "title": "T", "width": 640.0, "height": 400.0, "unit": "px", "colorProfile": "srgb" }),
    );
    assert_eq!(created["status"], "ok", "{created}");

    let text = call(
        &mut gateway,
        "execute_command",
        Some("doc_font"),
        json!({
            "commandId": "text.create",
            "params": { "x": 20.0, "y": 120.0, "text": "MIRACraft", "props": { "fontSize": 32.0 } }
        }),
    );
    assert_eq!(text["status"], "ok", "{text}");

    let tree = call(&mut gateway, "inspect_document", Some("doc_font"), json!({ "view": "tree", "depth": 4 }));
    let width = find_text_width(&tree["result"]["root"]).expect("nœud texte absent");
    // Sans police, la largeur vaut 1 ; avec le sous-ensemble, « MIRACraft » à 32 px
    // dépasse largement ce seuil.
    assert!(width > 50.0, "largeur mesurée : {width}");
}

fn find_text_width(node: &Value) -> Option<f64> {
    if node["type"] == "text" {
        return node["bounds"]["width"].as_f64();
    }
    node["children"]
        .as_array()?
        .iter()
        .find_map(find_text_width)
}
