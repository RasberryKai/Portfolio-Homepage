import { handle } from '../lib/visits.js'

export default {
  fetch(request) {
    return handle(request, 'script')
  }
}
