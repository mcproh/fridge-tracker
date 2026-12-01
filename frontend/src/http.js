// Достаёт понятное сообщение об ошибке из ответа бэкенда.
export async function readError(response, fallback) {
  try {
    const data = await response.json()
    const fields = data.fieldErrors ? Object.values(data.fieldErrors).join(', ') : ''
    return fields || data.message || fallback
  } catch {
    return fallback
  }
}
