import Alert from "./Alert.jsx";
import Button from "./Button.jsx";

export default function ErrorState({ error, onRetry, className }) {
  return (
    <Alert
      tone="danger"
      title="Le chargement a échoué"
      className={className}
      action={
        onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Réessayer
          </Button>
        )
      }
    >
      {error?.message}
    </Alert>
  );
}
