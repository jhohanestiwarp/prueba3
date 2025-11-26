export const isSsl = (sslData: string) => {
  if (sslData === 'true') {
    return true;
  } else {
    return false;
  }
};
