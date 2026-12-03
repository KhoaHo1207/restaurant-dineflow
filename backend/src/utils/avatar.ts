const avatarName = (fullName: string) => {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const familyName = words[0];
  const givenName = words.at(-1);

  if (!familyName || !givenName) {
    return { name: "?", length: "1" };
  }

  if (words.length === 1) {
    return { name: givenName, length: "1" };
  }

  return { name: `${givenName} ${familyName}`, length: "2" };
};

export const createInitialAvatar = (fullName: string) => {
  const { name, length } = avatarName(fullName);
  const params = new URLSearchParams({
    name,
    size: "128",
    rounded: "true",
    bold: "true",
    background: "random",
    color: "fff",
    length,
  });

  return `https://ui-avatars.com/api/?${params.toString()}`;
};
