export type KeepaApiEnvironment = "production" | "staging" | "development";

export type KeepaApiEnvironmentOption = {
  value: KeepaApiEnvironment;
  label: string;
};
