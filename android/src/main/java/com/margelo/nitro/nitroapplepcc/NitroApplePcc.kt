package com.margelo.nitro.nitroapplepcc
  
import com.facebook.proguard.annotations.DoNotStrip

@DoNotStrip
class NitroApplePcc : HybridNitroApplePccSpec() {
  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }
}
