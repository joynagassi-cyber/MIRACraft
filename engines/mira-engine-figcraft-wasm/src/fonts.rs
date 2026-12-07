//! Polices embarquées et manifeste de provenance.
//!
//! Le scan système de `figcraft-text` est inopérant en wasm : sans ces octets, la
//! mise en page garde `width = 1` et les glyphes exportés sont vides.

use serde::{Deserialize, Serialize};

/// Sous-ensemble DejaVu Sans (Bitstream Vera / domaine public), ASCII + latin
/// étendu + ponctuation typographique. Licence : `fonts/LICENSE-DejaVu.txt`.
pub const DEJAVU_SANS: &[u8] = include_bytes!("../fonts/DejaVuSans-subset.ttf");

const MANIFEST_JSON: &str = include_str!("../fonts/manifest.json");
const DEJAVU_LICENSE: &str = include_str!("../fonts/LICENSE-DejaVu.txt");

/// Description d'une police embarquée, adressée par contenu (ADR-034).
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct FontEntry {
    pub family: String,
    pub weight: u16,
    pub style: String,
    pub file: String,
    pub bytes: u64,
    pub sha256: String,
    pub license: String,
    pub license_file: String,
    pub unicode_ranges: Vec<String>,
    pub subset: SubsetRecipe,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct SubsetRecipe {
    pub tool: String,
    pub layout_features: Vec<String>,
    pub hinting: bool,
    pub desubroutinize: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct FontManifest {
    pub schema_version: u32,
    pub fonts: Vec<FontEntry>,
}

/// Manifeste versionné, désérialisé au premier appel puis re-sérialisé de façon
/// canonique : l'ordre des clés est celui des champs, sans mise en forme.
pub fn manifest() -> FontManifest {
    serde_json::from_str(MANIFEST_JSON).expect("fonts/manifest.json invalide")
}

pub fn manifest_json() -> String {
    serde_json::to_string(&manifest()).expect("manifeste de polices non sérialisable")
}

pub fn license_text() -> &'static str {
    DEJAVU_LICENSE
}

/// Charge le sous-ensemble dans la base de polices du moteur. Idempotent.
pub fn install() -> Vec<String> {
    figcraft_text::load_font_bytes(DEJAVU_SANS.to_vec())
}

#[cfg(test)]
mod tests {
    use super::*;
    use sha2::{Digest, Sha256};

    #[test]
    fn manifest_matches_embedded_bytes() {
        let manifest = manifest();
        assert_eq!(manifest.schema_version, 1);
        assert_eq!(manifest.fonts.len(), 1);

        let font = &manifest.fonts[0];
        assert_eq!(font.file, "DejaVuSans-subset.ttf");
        assert_eq!(font.family, "DejaVu Sans");
        assert_eq!(font.bytes, DEJAVU_SANS.len() as u64);

        let digest = Sha256::digest(DEJAVU_SANS);
        let hex: String = digest.iter().map(|byte| format!("{byte:02x}")).collect();
        assert_eq!(font.sha256, hex, "l'empreinte du manifeste ne couvre pas le fichier embarqué");
        assert!(!license_text().is_empty());
    }

    #[test]
    fn manifest_serialisation_is_stable() {
        let first = manifest_json();
        assert_eq!(first, manifest_json());
        assert!(!first.contains('\n'), "le JSON canonique ne doit pas être mis en forme");
        // Le manifeste canonique se relit à l'identique.
        assert_eq!(serde_json::from_str::<FontManifest>(&first).unwrap(), manifest());
    }
}
