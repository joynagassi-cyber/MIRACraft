//! Polices embarquées.
//!
//! Le scan système de `figcraft-text` est inopérant en wasm : sans ces octets, la
//! mise en page garde `width = 1` et les glyphes exportés sont vides.

/// Sous-ensemble DejaVu Sans (Bitstream Vera / domaine public), ASCII + latin
/// étendu + ponctuation typographique. Licence : `fonts/LICENSE-DejaVu.txt`.
pub const DEJAVU_SANS: &[u8] = include_bytes!("../fonts/DejaVuSans-subset.ttf");

/// Charge le sous-ensemble dans la base de polices du moteur. Idempotent.
pub fn install() -> Vec<String> {
    figcraft_text::load_font_bytes(DEJAVU_SANS.to_vec())
}
