const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here'

async function getKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const keyData = encoder.encode(ENCRYPTION_KEY)

  // First create a hash of the key to ensure correct length
  const hashBuffer = await crypto.subtle.digest('SHA-256', keyData)

  // Import the hash as the actual encryption key
  return crypto.subtle.importKey('raw', hashBuffer, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ])
}

export async function encrypt(text: string): Promise<string> {
  try {
    const encoder = new TextEncoder()
    const data = encoder.encode(text)

    // Get the properly formatted key
    const key = await getKey()

    // Generate random IV
    const iv = crypto.getRandomValues(new Uint8Array(12))

    // Encrypt the data
    const encryptedData = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)

    // Convert encrypted data and IV to base64
    const encryptedArray = new Uint8Array(encryptedData)
    const encryptedBase64 = btoa(String.fromCharCode(...encryptedArray))
    const ivBase64 = btoa(String.fromCharCode(...iv))

    return `${ivBase64}:${encryptedBase64}`
  } catch (error) {
    console.error('Encryption error:', error)
    throw error
  }
}

export async function decrypt(encryptedText: string): Promise<string> {
  try {
    const [ivBase64, encryptedBase64] = encryptedText.split(':')

    // Convert base64 back to bytes
    const iv = Uint8Array.from(atob(ivBase64 || ''), (c) => c.charCodeAt(0))
    const encryptedData = Uint8Array.from(atob(encryptedBase64 || ''), (c) => c.charCodeAt(0))

    // Get the properly formatted key
    const key = await getKey()

    // Decrypt the data
    const decryptedData = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encryptedData)

    // Convert back to string
    const decoder = new TextDecoder()
    return decoder.decode(decryptedData)
  } catch (error) {
    console.error('Decryption error:', error)
    throw error
  }
}
