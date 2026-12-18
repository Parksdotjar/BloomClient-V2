package org.delight.culling;
public class BudgetTest {
 static void check(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args){
  WorkBudget b=new WorkBudget();
  b.motion(6*6);check(b.allow(500,650_000L,0));
  b.motion(31*31);check(b.allow(3200,6_000_000L,1));
  check(b.allow(500,4_800_000L,2)); // dense mesh
  check(b.allow(700,1_200_000L,3)&&b.compact());
  check(b.interval(700)<=85*WorkBudget.MS);
  check(!b.allow(200,320_000L,3));
  check(b.waiting(3+WorkBudget.PROBE-1)&&!b.waiting(3+WorkBudget.PROBE));
  b.motion(11*11);
  check(!b.allow(300,750_000L,4+WorkBudget.PROBE)); // hysteresis
  check(b.allow(1600,2_400_000L,5+2*WorkBudget.PROBE)); // rapid scene change
  check(!b.compact());
  check(b.allow(710,1_000_000L,6+2*WorkBudget.PROBE)&&b.compact());
  b.motion(4*4);check(!b.bypass()&&!b.waiting(7+2*WorkBudget.PROBE));
  long first=b.interval(3200);
  b.completed(52_000_000L,2200,3200);
  check(b.interval(3200)>first);
  long useful=b.interval(3200);
  for(int i=0;i<8;i++)b.completed(52_000_000L,10,3200);
  check(b.interval(3200)>useful);
  for(int i=0;i<20;i++)b.completed(4_000_000L,2000,3200);
  check(b.interval(3200)==first);
  b.motion(30*30);b.allow(200,10,0);b.reset();
  check(!b.bypass()&&!b.waiting(1)&&b.interval(3200)==first);
  System.out.println("Passed density, speed, hysteresis, recovery, worker pacing and reset checks");
 }
}
