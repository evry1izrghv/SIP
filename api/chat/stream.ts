import {createVercelHandler} from '../../server/vercelHandler';

const handler = createVercelHandler('/api/chat/stream');
export default handler;
