import RoleModeView from "../../dashboard/components/RoleModeView";
import SpeakerSimpleSpacesView from "../../dashboard/speaker/simple/SpeakerSimpleSpacesView";
import SpeakerStandardSpacesView from "../../dashboard/speaker/standard/SpeakerStandardSpacesView";
import ViewerSimpleSpacesView from "../../dashboard/viewer/simple/ViewerSimpleSpacesView";
import ViewerStandardSpacesView from "../../dashboard/viewer/standard/ViewerStandardSpacesView";

export default function SpacesPage() {
  return (
    <RoleModeView
      speaker={{ simple: SpeakerSimpleSpacesView, standard: SpeakerStandardSpacesView }}
      viewer={{ simple: ViewerSimpleSpacesView, standard: ViewerStandardSpacesView }}
    />
  );
}
