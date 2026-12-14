import 'package:flutter/material.dart';

/// The PostParse "P" mark, matching the web favicon and the native launcher icon.
class BrandMark extends StatelessWidget {
  const BrandMark({super.key, this.height = 96, this.color = Colors.white});

  final double height;
  final Color color;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: height * 3 / 4,
    height: height,
    child: CustomPaint(painter: _BrandMarkPainter(color)),
  );
}

class _BrandMarkPainter extends CustomPainter {
  const _BrandMarkPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    // Same geometry as the web favicon path, rebased to its 12 x 16 bounding box.
    final scale = size.height / 16;
    canvas.save();
    canvas.translate((size.width - 12 * scale) / 2, 0);
    canvas.scale(scale);
    final mark = Path()
      ..fillType = PathFillType.evenOdd
      ..moveTo(0, 16)
      ..lineTo(0, 0)
      ..lineTo(7, 0)
      ..arcToPoint(
        const Offset(7, 10),
        radius: const Radius.circular(5),
        clockwise: true,
      )
      ..lineTo(4, 10)
      ..lineTo(4, 16)
      ..close()
      ..moveTo(4, 6)
      ..lineTo(7, 6)
      ..arcToPoint(
        const Offset(7, 4),
        radius: const Radius.circular(1),
        clockwise: false,
      )
      ..lineTo(4, 4)
      ..close();
    canvas.drawPath(mark, Paint()..color = color);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_BrandMarkPainter oldDelegate) =>
      oldDelegate.color != color;
}
