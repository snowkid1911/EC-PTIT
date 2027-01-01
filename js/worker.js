function ecWorker() {
  if (location.hostname.endsWith('.pages.dev')) {
    const code = "importScripts('https://snowkid1911.github.io/EC-PTIT/js/clang-worker.js');";
    return new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
  }
  return new Worker('js/clang-worker.js');
}
