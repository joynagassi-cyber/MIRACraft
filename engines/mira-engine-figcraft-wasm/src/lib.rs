//! Bindings WebAssembly du gateway MiraEngineGateway 1.0.0.
//!
//! Le module ne fait que deux choses : garder une instance `Gateway` vivante et
//! échanger du JSON avec le worker. Aucun type FigCraft ne sort de la frontière.

use std::cell::RefCell;

pub mod fonts;

use mira_engine_figcraft::Gateway;
use wasm_bindgen::prelude::*;

thread_local! {
    static GATEWAY: RefCell<Option<Gateway>> = const { RefCell::new(None) };
}

#[wasm_bindgen(start)]
pub fn start() {
    console_error_panic_hook::set_once();
}

fn with_gateway<R>(f: impl FnOnce(&mut Gateway) -> R) -> R {
    GATEWAY.with(|cell| {
        let mut slot = cell.borrow_mut();
        f(slot.get_or_insert_with(|| {
            fonts::install();
            Gateway::new()
        }))
    })
}

/// Découverte de capacités : mêmes 24 commandes curatées que `--describe` en natif.
#[wasm_bindgen]
pub fn describe() -> String {
    with_gateway(|gateway| {
        serde_json::to_string(&gateway.descriptor())
            .unwrap_or_else(|error| format!(r#"{{"status":"error","message":"{error}"}}"#))
    })
}

/// Familles chargées depuis les polices embarquées (vide = repli du moteur).
#[wasm_bindgen]
pub fn font_families() -> String {
    serde_json::to_string(&fonts::install()).unwrap_or_else(|_| "[]".to_string())
}

/// Manifeste des polices embarquées (famille, poids, empreinte, licence, recette
/// de sous-ensemble), adressé par contenu comme tout asset (ADR-034).
#[wasm_bindgen]
pub fn fonts_manifest() -> String {
    fonts::manifest_json()
}

/// Une requête gateway, une réponse gateway. Ne panique pas : une requête invalide
/// devient une réponse `INVALID_REQUEST`.
#[wasm_bindgen]
pub fn handle(request_json: &str) -> String {
    match serde_json::from_str::<serde_json::Value>(request_json) {
        Ok(request) => with_gateway(|gateway| {
            serde_json::to_string(&gateway.handle(&request)).unwrap_or_else(|error| {
                format!(r#"{{"status":"error","message":"{error}"}}"#)
            })
        }),
        Err(error) => format!(
            r#"{{"status":"error","error":{{"code":"INVALID_REQUEST","message":"JSON invalide : {error}","retriable":false}}}}"#
        ),
    }
}
