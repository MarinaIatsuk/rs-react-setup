import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error from the Error Boundary trigger');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Test Error Boundary
    </button>
  );
}
