export interface DHQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: DHQuizQuestion[] = [
  {
    question: "Alice and Bob's public keys, A and B, travel over the network in plain sight. What stops an eavesdropper from computing the shared secret?",
    options: [
      "The eavesdropper would need to solve the discrete logarithm problem to recover a private key",
      "The public keys are encrypted before being sent",
      "The eavesdropper doesn't know the modulus p",
      "Nothing — Diffie-Hellman is not actually secure",
    ],
    correctIndex: 0,
    explanation: "p and g are public by design. Security relies entirely on the difficulty of reversing modular exponentiation (recovering a from g^a mod p), not on hiding any of the numbers exchanged.",
  },
  {
    question: "Why do Alice and Bob both land on the exact same shared secret despite computing it differently?",
    options: [
      "They don't — they have to send the secret to each other afterward",
      "(g^b)^a mod p equals (g^a)^b mod p — both equal g^(ab), and multiplying the exponents a and b gives the same result in either order",
      "The server computes it for them",
      "It's coincidence for small numbers only",
    ],
    correctIndex: 1,
    explanation: "This always holds, for any a and b: (g^b)^a = g^(ab) = (g^a)^b. That algebraic identity is the entire mechanism behind Diffie-Hellman.",
  },
  {
    question: "What is a man-in-the-middle attack against plain Diffie-Hellman?",
    options: [
      "Brute-forcing every possible private key",
      "An attacker intercepts and replaces both public keys, establishing separate secrets with each party while relaying messages between them undetected",
      "Guessing the shared secret directly",
      "Overloading the network with traffic",
    ],
    correctIndex: 1,
    explanation: "Without authenticating the public keys (e.g. with certificates), Alice can't be sure the \"public key from Bob\" she received wasn't swapped in transit by an attacker impersonating both sides.",
  },
  {
    question: "Why are the small demo primes used in this app (p=23, p=97, p=467) unsafe for real use?",
    options: [
      "They're not actually prime",
      "They make the math run too slowly",
      "The discrete logarithm problem becomes trivial to brute-force for small p",
      "They only work with even generators",
    ],
    correctIndex: 2,
    explanation: "Real Diffie-Hellman uses primes with hundreds of digits specifically because the discrete logarithm problem needs to stay computationally infeasible — small primes can be brute-forced in milliseconds.",
  },
  {
    question: "What does the private key (a or b) get used for, and does it ever get transmitted?",
    options: [
      "It's transmitted once, encrypted with the public key",
      "It's used only locally to compute the public key and the final shared secret — it never leaves the owner's machine",
      "It's the same as the shared secret",
      "It's sent to a trusted third party for verification",
    ],
    correctIndex: 1,
    explanation: "The entire point of the protocol is that a and b never need to be sent anywhere. Only g^a mod p and g^b mod p travel over the network.",
  },
];

export function getRandomDHQuestion(excludeIndex?: number): { index: number; question: DHQuizQuestion } {
  let index = Math.floor(Math.random() * QUESTIONS.length);
  if (QUESTIONS.length > 1 && index === excludeIndex) {
    index = (index + 1) % QUESTIONS.length;
  }
  return { index, question: QUESTIONS[index] };
}
