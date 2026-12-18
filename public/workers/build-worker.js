'use client';

importScripts('/vendor/mp4box.all.min.js');

let decoder;
let file;
let failed = false;
let timer;
let samples = [];
let submitted = 0;
let outstanding = 0;
let encoding = 0;
let expected = 0;
let flushing = false;
const bitmaps = [];

function fail(error) {
  if (failed) return;
  failed = true;
  clearTimeout(timer);
  self.postMessage({ err: error?.message || String(error) });
  if (decoder && decoder.state !== 'closed') decoder.close();
}

function getDescription(mp4, trackId) {
  const trak = mp4.getTrackById(trackId);
  for (const entry of trak.mdia.minf.stbl.stsd.entries) {
    const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
    if (box) {
      const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
      box.write(stream);
      return new Uint8Array(stream.buffer, 8, stream.position - 8);
    }
  }
  throw new Error('No codec description');
}

function feed() {
  if (failed || !decoder) return;
  try {
    while (samples.length && outstanding + encoding <= 16 && decoder.decodeQueueSize <= 6) {
      const sample = samples.shift();
      if (submitted === 0 && !sample.is_sync) throw new Error('First sample is not a key frame');
      decoder.decode(new EncodedVideoChunk({
        type: sample.is_sync ? 'key' : 'delta',
        timestamp: Math.round(1e6 * sample.cts / sample.timescale),
        duration: Math.round(1e6 * sample.duration / sample.timescale),
        data: sample.data
      }));
      submitted++;
      outstanding++;
    }
    if (submitted === expected && !flushing) {
      flushing = true;
      decoder.flush().then(async () => {
        await Promise.all(bitmaps);
        if (!failed) self.postMessage({ done: true, count: bitmaps.length });
        if (decoder.state !== 'closed') decoder.close();
      }).catch(fail);
    } else if (!flushing && samples.length) {
      clearTimeout(timer);
      timer = setTimeout(feed, 8);
    }
  } catch (error) {
    fail(error);
  }
}

async function start(url) {
  try {
    file = MP4Box.createFile(true);
    file.onError = fail;
    file.onSamples = (_id, _user, batch) => {
      samples.push(...batch);
      feed();
    };
    file.onReady = async (info) => {
      try {
        const track = info.videoTracks[0];
        if (!track) throw new Error('No video track');
        const config = {
          codec: track.codec,
          codedWidth: track.video.width,
          codedHeight: track.video.height,
          description: getDescription(file, track.id)
        };
        const support = await VideoDecoder.isConfigSupported(config);
        if (!support.supported) throw new Error('Video codec is unsupported');
        expected = track.nb_samples;
        decoder = new VideoDecoder({
          output(frame) {
            outstanding--;
            encoding++;
            const i = Math.round(frame.timestamp / 1e6 * 25);
            const task = createImageBitmap(frame).then((bitmap) => {
              if (failed) bitmap.close();
              else self.postMessage({ i, bitmap }, [bitmap]);
            }).catch(fail).finally(() => frame.close());
            bitmaps.push(task);
            feed();
          },
          error: fail
        });
        decoder.configure(config);
        file.setExtractionOptions(track.id, null, { nbSamples: 250 });
        file.start();
        feed();
      } catch (error) {
        fail(error);
      }
    };
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) throw new Error('Build clip fetch failed');
    const buffer = await response.arrayBuffer();
    buffer.fileStart = 0;
    file.appendBuffer(buffer);
    file.flush();
  } catch (error) {
    fail(error);
  }
}

self.onmessage = ({ data }) => {
  if (data.url) start(data.url);
  if (data.encoded) {
    encoding--;
    feed();
  }
};
