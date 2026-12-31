# M5 browser trace

Chrome DevTools MCP, isolated local tab with the original 127.0.0.1 port, navigation reload ignoring the HTTP cache. No network or CPU throttling. Concurrent testing on the same M2 Pro. No remote-origin page loads. No console messages. Ten HTTP 200s including Wasm and one favicon 304. Local navigation only.


  - LCP: 293 ms
  - LCP breakdown:
    - TTFB: 5 ms
    - Render delay: 288 ms
  - CLS: 0.00


The trace records rendering, separate from readiness marks and effective audio start.
