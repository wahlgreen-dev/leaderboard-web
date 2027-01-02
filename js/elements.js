export function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

export function createLoading() {
  return createElement("p", "Loading...");
}

export async function refresh(load, cached) {
  try {
    return await load();
  } catch (error) {
    if (cached)
      return cached;

    throw error;
  }
}
