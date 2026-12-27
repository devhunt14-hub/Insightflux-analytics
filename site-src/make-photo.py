"""Turn a photo into a 3D picture for the site.

    python site-src/make-photo.py photo.jpg name [model.onnx]     -> site/assets/photos/name.js

Needs: pip install pillow numpy onnxruntime, and the free Depth Anything V2 Small model (Apache 2.0):
https://huggingface.co/onnx-community/depth-anything-v2-small  (onnx/model.onnx, about 95 MB, saved next to this file).
Then use the name in SCENES in site/js/photo3d.js.
"""
import base64, io, pathlib, sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter, ImageOps

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'site' / 'assets' / 'photos'
WIDTH, RATIO = 960, 3 / 2


def session(model):
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    return ort.InferenceSession(str(model), opts, providers=['CPUExecutionProvider'])


def depth_map(sess, im):
    """Relative depth, 1 = nearest, softened so that outlines stay clean when the camera moves."""
    small = im.resize((770, 518), Image.LANCZOS)
    x = (np.asarray(small, np.float32) / 255 - [.485, .456, .406]) / [.229, .224, .225]
    d = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
    lo, hi = np.percentile(d, 1), np.percentile(d, 99)
    d = np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1)
    # widen near things a little and blur at full precision, then store losslessly: compression noise would fray the outlines
    g = Image.fromarray(d.astype(np.float32)).resize((600, 400), Image.BICUBIC)
    a = np.asarray(Image.fromarray((np.clip(np.asarray(g), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32)
    k = np.exp(-np.arange(-9, 10) ** 2 / 18.); k /= k.sum()
    for axis in (0, 1):
        pad = [(9, 9) if i == axis else (0, 0) for i in (0, 1)]
        a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), axis, np.pad(a, pad, 'edge'))
    return Image.fromarray(np.round(a).astype(np.uint8)).resize((384, 256), Image.BICUBIC)


def uri(im, **how):
    b = io.BytesIO()
    im.save(b, 'WEBP', method=6, **how)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def make(sess, src, name, center=(.5, .5)):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im = ImageOps.fit(im, (WIDTH, round(WIDTH / RATIO)), Image.LANCZOS, centering=center)
    depth = depth_map(sess, im)
    OUT.mkdir(parents=True, exist_ok=True)
    js = f"PHOTO3D.put('{name}',{im.width},{im.height},'{uri(im, quality=78)}','{uri(depth.convert('RGB'), lossless=True)}');\n"
    (OUT / f'{name}.js').write_text(js, encoding='ascii')
    return im, depth, len(js)


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    model = sys.argv[3] if len(sys.argv) > 3 else HERE / 'model.onnx'
    print(sys.argv[2], make(session(model), sys.argv[1], sys.argv[2])[2] // 1024, 'KB')
