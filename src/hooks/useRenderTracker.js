import { useRef, useEffect } from "react";

export default function useRenderTracker(name) {
  const count = useRef(0);

  useEffect(() => {
    count.current++;
    console.log(`${name} rendered ${count.current} times`);
  });
}
