import RoleModeView from "../../dashboard/components/RoleModeView";
import SpeakerSimpleRecordingsView from "../../dashboard/speaker/simple/SpeakerSimpleRecordingsView";
import SpeakerStandardRecordingsView from "../../dashboard/speaker/standard/SpeakerStandardRecordingsView";
import ViewerSimpleRecordingsView from "../../dashboard/viewer/simple/ViewerSimpleRecordingsView";
import ViewerStandardRecordingsView from "../../dashboard/viewer/standard/ViewerStandardRecordingsView";

export default function RecordingsPage() {
  return (
    <RoleModeView
      speaker={{ simple: SpeakerSimpleRecordingsView, standard: SpeakerStandardRecordingsView }}
      viewer={{ simple: ViewerSimpleRecordingsView, standard: ViewerStandardRecordingsView }}
    />
  );
}
