// Serialize requests to keep the last page in order even on a slow connection.
export function createPageSaver(save, delay = 650) {
  let pending;
  let timer;
  let chain = Promise.resolve();
  function flush() {
    clearTimeout(timer);
    if (pending) {
      const snapshot = pending;
      pending = null;
      chain = chain.catch(() => {}).then(() => save(snapshot));
    }
    return chain;
  }
  return {
    visit(currentPage, totalPages) {
      const highestPage = Math.max(pending?.highestPage || 0, currentPage);
      pending = { currentPage, highestPage, totalPages };
      clearTimeout(timer);
      timer = setTimeout(() => flush().catch(() => {}), delay);
    },
    flush,
  };
}

export function downloadBlob(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
