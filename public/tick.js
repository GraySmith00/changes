// Wake the scheduler off the UI animation loop. AudioContext owns all timestamps.
let timer
onmessage = ({data}) => {
  clearInterval(timer)
  if (data) timer = setInterval(() => postMessage(data), 32)
}
