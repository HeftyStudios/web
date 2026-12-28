import downloads from '../data/downloads.json';

export function GET() {
  return Response.json(downloads);
}
