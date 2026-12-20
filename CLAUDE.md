# Ayat Ayat Motivasi — PWA

Rancangan: `docs/superpowers/specs/2026-12-20-ayatmotivasi-pwa-design.md`.
Rencana: `docs/superpowers/plans/2026-12-20-ayatmotivasi-pwa.md`.

## Standar kode (permintaan pemilik, 20 Des 2026: kode bersih dan mudah dirawat)

- Satu berkas, satu tanggung jawab. Kode per fitur tinggal di `src/features/<fitur>/`; yang dipakai lintas fitur di `src/lib/` atau `src/styles/`. Logika hitung dan data dipisah dari komponen tampilan supaya bisa diuji tanpa layar.
- Nama dalam bahasa Indonesia yang menjelaskan maksud (`hitungJadwal`, `ambilSurah`), konsisten dengan yang sudah ada. Tanpa singkatan yang tidak umum.
- TypeScript ketat: tanpa `any`, tanpa `@ts-ignore`. Data dari luar (localStorage, berkas JSON, URL) divalidasi sebelum dipakai.
- Tanpa duplikasi: aturan gaya bersama di `src/styles/base.css`, warna dan ukuran hanya lewat token di `src/styles/tokens.css`.
- Tanpa kode mati, `console.log`, atau TODO tanpa pemilik. Komentar hanya untuk alasan yang tidak terbaca dari kodenya.
- Setiap perilaku punya uji di samping berkasnya (`*.test.ts(x)`). Sebelum commit: `npm test`, `npm run test:scripts`, `npm run lint`, dan `npm run build` harus lolos tanpa peringatan.
- Tanpa dependensi baru kecuali benar-benar perlu; sebutkan alasannya di pesan commit.
- Data dibuat ulang oleh skrip di `scripts/` (lihat `SUMBER*.md` di samping datanya), tidak pernah disunting tangan.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.claude/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.claude/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.claude/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.claude/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
