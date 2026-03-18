import { getStorage } from 'firebase/storage'
import { firebaseApp } from './firebase'

const storage = firebaseApp ? getStorage(firebaseApp) : null

export { storage }