# Empreintes du dossier de recherche v0.1

**Document :** `RND-PD-ARCHIVE-v0.1`  
**Date de calcul :** 2026-12-12  
**Méthode :** `sha256sum` sur chaque fichier livré par le porteur le 2026-12-12.

Ces fichiers sont les copies **strictement identiques** de l'archive
`MIRACraft_RnD_Dossier_2026-12-12.zip` reçue. Ils ne doivent pas être modifiés : toute correction
ou mise à jour se fait dans les versions de travail `../0X-*.md` ou dans les études.

| Fichier | SHA-256 |
|---|---|
| `00-cadrage-vision.md` | `ad9dc8667af49afe847c36b0ed76be71bae409e805c73f1977ef007efe9724cf` |
| `01-workflow-professionnel.md` | `db500c7cdbe0d23f5982d2f257fef775d1d9d654fa35ce212136ef409d7dba45` |
| `02-product-discovery-agent.md` | `36ea91cbdeec9a4fd867850dde2032616b1c6bc0d4f2ce9456954d08bb6ba149` |
| `03-product-experience-graph.md` | `7665812aa0b9db0c4a17dc1e9f807bf1355958080e00931659abed6a256458ca` |
| `04-benchmark-claude-stitch-figma.md` | `16b9e408ba36f402a8a24ee290c3455d9b3ed0a81656324e614a5a59872b2278` |
| `05-registre-decisions-hypotheses.md` | `0357eedde7763b6fcde42b4b1ebb9c8b3fc6546da63f4037771102307146da62` |
| `06-bibliographie.md` | `cf75da0574e73b30d888aa0a5edc1cbf090ce70fa1490c4f4afc534ae72f5853` |
| `MIRACraft_Dossier_RnD_Product_Design_v0.1.md` | `71b49d612fd1a526bb84405d4d3ea873a70d18d96a34a6e9f2cdfd5a70994cbc` |
| `README.md` | `fcddbe374d95b4400a878fb9f88960a86e2ee413e7c6275fcb0804cdbf6551e6` |

## Vérification

```sh
cd docs/research/product-design/archive/v0.1-source
sha256sum -c <(printf '%s\n' \
  'ad9dc8667af49afe847c36b0ed76be71bae409e805c73f1977ef007efe9724cf  00-cadrage-vision.md' \
  'db500c7cdbe0d23f5982d2f257fef775d1d9d654fa35ce212136ef409d7dba45  01-workflow-professionnel.md' \
  '36ea91cbdeec9a4fd867850dde2032616b1c6bc0d4f2ce9456954d08bb6ba149  02-product-discovery-agent.md' \
  '7665812aa0b9db0c4a17dc1e9f807bf1355958080e00931659abed6a256458ca  03-product-experience-graph.md' \
  '16b9e408ba36f402a8a24ee290c3455d9b3ed0a81656324e614a5a59872b2278  04-benchmark-claude-stitch-figma.md' \
  '0357eedde7763b6fcde42b4b1ebb9c8b3fc6546da63f4037771102307146da62  05-registre-decisions-hypotheses.md' \
  'cf75da0574e73b30d888aa0a5edc1cbf090ce70fa1490c4f4afc534ae72f5853  06-bibliographie.md' \
  '71b49d612fd1a526bb84405d4d3ea873a70d18d96a34a6e9f2cdfd5a70994cbc  MIRACraft_Dossier_RnD_Product_Design_v0.1.md' \
  'fcddbe374d95b4400a878fb9f88960a86e2ee413e7c6275fcb0804cdbf6551e6  README.md')
```
