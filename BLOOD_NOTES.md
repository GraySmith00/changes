# Blood 0.0.28 field notes

Source `scripts/env.sh` in the project root, run `scripts/b check --all-errors`, `scripts/b test app/` or `scripts/b build`. The wrapper times the exact command. The cache must live outside the checkout. The web target needs LLVM Clang with wasm32 and wasm-ld. The project-local release is pinned independently of global tools.

- Use `blood map --sig 'std.f64.exp2'` and check source in the pinned web package. The numeric method works in zero-import Wasm.
- Use `v.el("output") { v => v.text("A4") }` for tags without a convenience method. Prefer `v.text` for all user input.
- `Msg` must implement Copy for IslandHost.binding_at. Host payloads arrive separately. Keep one host in a std.hot box and put it back on every successful take. Use flush for short output buffers, never reapply actions.
- The M0 source is preserved by tag M0. The test compares real Web Audio analyser data and compiled exports. Use the same browser channels in later checks.
- An owned-looking slice in a chained split triggered `view_escapes`. Even a named string annotation did not suffice. `let suffix = token[n..token.len()].clone()` followed by `suffix.split("/")` passed. An index into UTF-8 must be a character boundary.
- Unqualified private functions can be shared across files in one namespace. A private method is file-local. Use the standard library for numeric operations and JSON.
- A binding like `let a = s.setup` can move a field out of a mutable parameter. If an edit can return early, use `s.setup.clone()` for a draft and replace the owner only after validation. For nested SVG closures, binding the path string before entering the closure avoided an escaping view.
- Use `h.begin_view()` with `v.memo(key,revision)` on one root node. Include the hint state and chord in the revision. Use `h.emit_cmds_only` for clock notifications that do not change the view.
- At this pin, deriving std.Json for a record with a fixed-size array field failed. An explicitly validated Vec (size and range checked) works for mixer channels. Use required version fields in external formats. Fields with defaults are optional in the decoder.
- `std.json.decode<T>(raw)` is fallible, not an Option. Use `?? return .None` inside a parser that returns Option. Do not keep a borrowed entry from a Vec alive across a mutation of its enclosing state.

## Three release fixes worth keeping

- `v.value_prop` is controlled. The renderer emits it on every commit, even if the previous view’s value was identical. For number and tuning fields, bind `v.on_input(.Editing(id))` to an ephemeral buffer and `v.on_change(.Field(id))` to validation and persistence. The input event needs no view commit. This prevents a tempo draft disappearing on a beat. [Six reproductions and fixes](evidence/M6/drafts.txt) cover all three engines.
- Give untyped floats and variants an expected type, as in `let pair: Option<Position> = .None`. When parsing numbers, `std.num.parse_u64(text) ?? return false` handles malformed and overflowing input. `Vec.remove` is also fallible. Clone a value still needed after mutation and keep structs borrowed on the audio path.
- `verify` is a test dependency. In [model_tests](app/model_tests.blood), `verify.spec<Model,Deck,Op>(Model {})` explores a projection of the real reducer. Assert exhaustion **and** expected graph size. `try_explore` checks that a broken model actually violates the invariant. Tracking stale IDs alone missed two unlock notifications with the same ID. Check both ID and pending status.

The pinned [blood-web DOM diff](https://github.com/anomalyco/blood-web/blob/3f1b2592314d5529a44578bd515bc5dcc8f164f1/pkg/web/diff.blood) and [model library](https://github.com/anomalyco/blood/tree/c3b7430d145ebedb7248e0b92a86780d14c8c211/pkg/verify) are the source references for these observations.
