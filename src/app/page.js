import fs from 'fs';
import path from 'path';
import AppShell from '../components/AppShell';

export default function Home() {
  const htmlPath = path.join(process.cwd(), 'public', 'neurohabit.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const bodyContent = html.split('<body>')[1].split('</body>')[0];
  return <AppShell bodyHtml={bodyContent} />;
}
