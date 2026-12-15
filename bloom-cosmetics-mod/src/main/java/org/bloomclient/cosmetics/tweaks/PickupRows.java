package org.bloomclient.cosmetics.tweaks;

import java.util.*;
import java.util.function.BiPredicate;

// Row positions are expressed in slots above the bottom. Retarget from the
// current animated position so bursts never snap to the previous destination.
final class PickupRows<T> {
    static final class Row<T> {
        final T item;
        long count, born, moved, seen;
        double from;
        int target;
        Row(T item, int amount, long now) {
            this.item=item;
            count=amount;
            born=moved=seen=now;
            from=-1;
        }
        double position(long now, int duration) {
            double t=Math.clamp((now-moved)/(double)duration,0,1);
            return target+(from-target)*Math.pow(1-t,3);
        }
        double opacity(long now, int duration, int lifetime) {
            return Math.clamp(Math.min(now-born,seen+lifetime-now)/(double)duration,0,1);
        }
    }

    final List<Row<T>> rows = new ArrayList<>();
    void expire(long now, int lifetime, int limit) {
        rows.removeIf(row -> now-row.seen >= lifetime);
        if (rows.size()>limit) rows.subList(limit,rows.size()).clear();
    }
    void add(T item, int count, long now, int duration, int limit, BiPredicate<T,T> same) {
        if (count<=0) return;
        Row<T> found=null;
        for (var row:rows) if (same.test(row.item,item)) { found=row; break; }
        if (found!=null) {
            rows.remove(found);
            found.count+=count;
            found.seen=now;
        } else found=new Row<>(item,count,now);
        rows.addFirst(found);
        if (rows.size()>limit) rows.removeLast();
        for (int i=0;i<rows.size();i++) {
            var row=rows.get(i);
            if (row.target==i) continue;
            row.from=row.position(now,duration);
            row.target=i;
            row.moved=now;
        }
    }
}
