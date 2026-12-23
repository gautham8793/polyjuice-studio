// Cut the main subject (person, animal, object) out of a photo with macOS Vision (macOS 14+), via JXA
// (swiftc is broken on this Mac's Command Line Tools).
//   osascript -l JavaScript tools/subject_cutout.js /abs/in.jpg /abs/out.png
// Writes a full-size PNG: the subject with soft alpha, everything else transparent.
ObjC.import("Vision");
ObjC.import("CoreImage");
ObjC.import("AppKit");

function run(argv) {
  const ci = $.CIImage.imageWithContentsOfURL($.NSURL.fileURLWithPath(argv[0]));
  if (!ci || ci.isNil()) return "cannot read " + argv[0];
  const handler = $.VNImageRequestHandler.alloc.initWithCIImageOptions(ci, $({}));
  const req = $.VNGenerateForegroundInstanceMaskRequest.alloc.init;
  const err = Ref();
  handler.performRequestsError($([req]), err);
  if (req.results.count === 0) return "no subject found";
  const obs = req.results.objectAtIndex(0);
  const buf = obs.generateMaskedImageOfInstancesFromRequestHandlerCroppedToInstancesExtentError(obs.allInstances, handler, false, err);
  const out = $.CIImage.imageWithCVPixelBuffer(buf);
  const rep = $.NSBitmapImageRep.alloc.initWithCIImage(out);
  const png = rep.representationUsingTypeProperties(4 /* PNG */, $({}));
  png.writeToFileAtomically(argv[1], true);
  return "wrote " + argv[1] + " instances=" + obs.allInstances.count;
}
