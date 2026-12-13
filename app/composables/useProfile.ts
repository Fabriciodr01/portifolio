export function useProfile() {
  return useAsyncData('profile', () => queryCollection('profile').first())
}
