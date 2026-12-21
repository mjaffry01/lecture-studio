import { createStudioServer } from './studio-server.mjs';

const spaceHost = process.env.HF_SPACE_HOST || process.env.SPACE_HOST;
if (spaceHost && !/^[a-z0-9-]+\.hf\.space$/i.test(spaceHost)) {
  throw new Error('Hugging Face provided an unexpected Space hostname.');
}
const hostedOrigin = spaceHost ? `https://${spaceHost.toLowerCase()}` : '';
const server = await createStudioServer(process.env, hostedOrigin);

const port = Number(process.env.PORT || 7860);
server.listen(port, hostedOrigin ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`Lecture Studio is listening on port ${server.address().port}.`);
});
