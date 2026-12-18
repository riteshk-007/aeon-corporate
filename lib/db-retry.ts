/**
 * Runs a database read up to `attempts` times. A sleeping or busy database (Neon waking up, many
 * pages rendering at once) usually answers on the second try.
 */
export async function withRetry<T>(read: () => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await read()
    } catch (error) {
      if (i >= attempts) throw error
      await new Promise((done) => setTimeout(done, i * 800))
    }
  }
}
