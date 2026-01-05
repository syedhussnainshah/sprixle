export function useUnderDevelopment() {
  const isUnderDevelopment = process.env.NEXT_PUBLIC_UNDER_DEVELOPMENT === 'true';
  
  return {
    isUnderDevelopment,
    isReady: !isUnderDevelopment
  };
}

export default useUnderDevelopment;
