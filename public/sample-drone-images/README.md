# Sample Drone Images

A curated set of **15 aerial building-facade images** used as demo and
test fixtures for the drone surveillance MVP. Images are sourced from the
CUBIT dataset (see below) and hand-picked to exercise a mix of defect
types, severities, and image-quality conditions (glare, oblique angle,
partial occlusion) so that both the detection pipeline and the schema's
`imageQualityNotes` field are meaningfully tested.

This folder is **not** a training corpus. It is a small, stable fixture
set the full dataset lives with the original authors and should be
downloaded from there for any training or larger-scale evaluation work.

## Full dataset

The complete CUBIT dataset (thousands of high-resolution UAV-captured
facade defect images) is available from the original authors at:

<https://github.com/BenyunZhao/CUPID-defect-detector>

Please refer to that repository for the full dataset, up-to-date
download links, and any licensing or usage terms attached to the data.

## Citation and acknowledgement

Per the dataset authors, use of these images requires acknowledgement
via citation of the accompanying paper. If you use any of the sample
images in this folder — for demos, testing, publications, or downstream
work — please cite:

> Zhao, B., Zhang, J., Huang, Y., Chen, X., et al. *From instance
> segmentation to physical quantification: High-resolution UAV-based
> dataset for façade defect assessment.* Automation in Construction,
> vol. 188, 2026.
> <https://doi.org/10.1016/j.autcon.2026.106980>

We gratefully acknowledge the CUBIT dataset authors for making this
imagery available to the research and development community.

## What's in this folder

15 JPEG images captured from UAV / drone platforms, showing building
facades and concrete surfaces at typical aerial standoff distances.
Filenames follow the original CUBIT naming convention (`hkXXXX.jpg`) so
they can be cross-referenced against the source dataset's annotation
files if needed.

Selection criteria used when curating:

- **Coverage across defect types** as defined in `lib/schemas.ts`
  (`DefectType` enum) — cracks, spalling, corrosion, and clean/no-defect
  baseline cases.
- **A range of severities**, from hairline surface features to more
  pronounced damage, so that the `severity` field is meaningfully
  exercised.
- **Varied image quality on purpose** — some crisp, some with glare,
  oblique angles, or partial occlusion — so downstream components have
  something to fill the `imageQualityNotes` field with.
- **A few clean-structure images** so that `defects: []` (a valid
  detection result meaning "nothing found") is a tested case rather
  than an untested edge condition.

## How to use these

- **Demo / manual testing:** upload any image via the app's normal upload
  flow. Because this folder lives under `public/`, the files are also
  reachable directly at `/sample-drone-images/<filename>` if a
  sample-picker UI wants to list or preview them.
- **Automated tests (Team 5):** reference files by relative path from
  the repo root. When a `manifest.json` is added alongside these images
  (pairing each file with expected ground-truth defects), tests can
  compare detection output against known-good expectations.

## Adding or replacing images

Keep the folder small and curated — this is a fixture set, not a corpus.
When adding an image:

1. Confirm it comes from the CUBIT source above (or update this README
   if introducing a new source with its own licensing and citation).
2. Keep individual files reasonably sized (well under the app's
   `MAX_UPLOAD_BYTES` limit).
3. Prefer images that exercise a defect type / severity / quality
   condition not already well-represented in the existing set.
4. Update the `manifest.json` ground-truth entry for the new image so
   