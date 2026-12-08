import { useEffect, useState } from 'react';
import { staticFile, useDelayRender } from 'remotion';

type Waveforms = { rough: number[]; desk: number[][]; motion: number[]; explainer: number[] };
let request: Promise<Waveforms> | undefined;

export function useWaveforms() {
  const [data, setData] = useState<Waveforms>();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender('Read waveform peaks from the source audio'));
  useEffect(() => {
    request ??= fetch(staticFile('ai-editing-v3/waveforms.json')).then((response) => {
      if (!response.ok) throw new Error(`Waveform request failed (${response.status})`);
      return response.json() as Promise<Waveforms>;
    });
    request.then(setData, cancelRender);
  }, [cancelRender]);
  useEffect(() => {
    if (data) continueRender(handle);
  }, [data, continueRender, handle]);
  return data;
}
