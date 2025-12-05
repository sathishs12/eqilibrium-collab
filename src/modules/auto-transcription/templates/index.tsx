import { FC } from "react"
import AutoTranscription from "../section/auto-transcription"

interface AutoTranscriptionTemplateProps {}

const AutoTranscriptionTemplate: FC<AutoTranscriptionTemplateProps> = () => {
  return (
    <div className=''>
      <AutoTranscription />
    </div>
  )
}

export default AutoTranscriptionTemplate
