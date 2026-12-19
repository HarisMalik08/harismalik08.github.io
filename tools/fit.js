/* Find the best JPEG that fits under a byte limit.
   encode(width, height, quality) -> Promise of an object with a .size in bytes.
   Quality is lowered first; pixels are reduced only when quality alone is not enough. */
async function fitUnderLimit(encode, width, height, maxBytes) {
  let w = width, h = height;
  while (w >= 60 && h >= 30) {
    let low = 40, high = 95, best = null;
    while (low <= high) {
      const mid = (low + high) >> 1;
      const blob = await encode(w, h, mid / 100);
      if (blob.size < maxBytes) {
        best = { blob, width: w, height: h, quality: mid };
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    if (best) return best;
    w = Math.round(w * 0.9);
    h = Math.round(h * 0.9);
  }
  return null;
}
if (typeof module !== "undefined") module.exports = { fitUnderLimit };
