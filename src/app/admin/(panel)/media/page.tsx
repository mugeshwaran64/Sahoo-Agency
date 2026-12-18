import { listMedia } from '../../actions';
import { MediaLibrary } from '@/components/admin/Media';

export default async function MediaPage() {
  const files = await listMedia();
  return (
    <>
      <div className="ad-top"><div><h1>Media library</h1><p>Upload all your images here once, then pick them in any page, section, project or theme.</p></div></div>
      <MediaLibrary initial={files} />
    </>
  );
}
