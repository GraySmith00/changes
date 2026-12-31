# Blood 0.0.28 field notes

Source `scripts/env.sh` in the project root, run `scripts/b check --all-errors`, `scripts/b test app/` or `scripts/b build`. The wrapper times the exact command. The cache must live outside the checkout. The web target needs LLVM Clang with wasm32 and wasm-ld. The project-local release is pinned independently of global tools.

- Use `blood map --sig 'std.f64.exp2'` and check source in the pinned web package. The numeric method works in zero-import Wasm.
- Use `v.el("output") { v => v.text("A4") }` for tags without a convenience method. Prefer `v.text` for all user input.
- `Msg` must implement Copy for IslandHost.binding_at. Host payloads arrive separately. Keep one host in a std.hot box and put it back on every successful take. Use flush for short output buffers, never reapply actions.
- The M0 source is preserved by tag M0. The test compares real Web Audio analyser data and compiled exports. Use the same browser channels in later checks.
- An owned-looking slice in a chained split triggered `view_escapes`. Even a named string annotation did not suffice. `let suffix = token[n..token.len()].clone()` followed by `suffix.split("/")` passed. An index into UTF-8 must be a character boundary.
- Unqualified private functions can be shared across files in one namespace. A private method is file-local. Use the standard library for numeric operations and JSON.
