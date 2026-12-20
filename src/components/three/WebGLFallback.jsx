export function WebGLFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060608]"
    >
      <div className="absolute left-1/2 top-[42%] h-[78vw] max-h-[820px] w-[78vw] max-w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(41,37,36,0.52)_0%,rgba(245,158,11,0.12)_35%,rgba(6,6,8,0)_70%)] blur-2xl" />
    </div>
  )
}
