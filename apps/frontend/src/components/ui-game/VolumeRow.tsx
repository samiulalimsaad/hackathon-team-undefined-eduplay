interface VolumeRowProps {
  volume: number
  disabled: boolean
  onChange: (volume: number) => void
}

/** Music volume slider row (0-1 volume, rendered as 0-100 step-5 range input). */
export function VolumeRow({ volume, disabled, onChange }: VolumeRowProps) {
  return (
    <div className={`flex items-center justify-between gap-4 py-3 ${disabled ? 'opacity-50' : ''}`}>
      <div>
        <p className="text-sm font-medium text-cream">Music volume</p>
        <p className="text-xs text-cream/85">Loudness of background music and stings.</p>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(volume * 100)}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        aria-label="Music volume"
        className="h-1.5 w-32 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed"
      />
    </div>
  )
}

export default VolumeRow
