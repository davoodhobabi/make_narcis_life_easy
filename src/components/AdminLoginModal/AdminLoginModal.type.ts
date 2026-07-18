export type AdminLoginFormState = {
  userName: string;
  password: string;
};

export type AdminLoginModalProps = {
  open: boolean;
  onClose: () => void;
  onLoggedIn: () => void;
};
